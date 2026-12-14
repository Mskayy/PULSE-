package com.pulse;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev-h2")
class PulseApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void seededCatalogLoadsFiveProducts() throws Exception {
        mockMvc.perform(get("/api/products?size=20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(greaterThanOrEqualTo(5))));

        mockMvc.perform(get("/api/products/slug/pulse-one"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("PULSE ONE"))
                .andExpect(jsonPath("$.price").value(24500.00));
    }

    @Test
    void fullCustomerJourneyAndAdminSecurity() throws Exception {
        // 1. Unauthorized admin access blocked
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isForbidden());

        // 2. Guest adds PULSE ONE to cart
        JsonNode product = objectMapper.readTree(
                mockMvc.perform(get("/api/products/slug/pulse-one"))
                        .andReturn().getResponse().getContentAsString());
        long productId = product.get("id").asLong();
        int initialStock = product.get("stockQuantity").asInt();

        MvcResult cartRes = mockMvc.perform(post("/api/cart/items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "productId", productId,
                                "quantity", 2
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(2))
                .andReturn();

        String sessionId = cartRes.getResponse().getHeader("X-Cart-Session");

        // 3. Register customer (merges guest cart)
        String email = "customer_" + System.currentTimeMillis() + "@example.com";
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .header("X-Cart-Session", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Zainab Tariq",
                                "email", email,
                                "password", "SecurePass123",
                                "phone", "03001234567"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("CUSTOMER"))
                .andReturn();

        String customerToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();

        // 4. Customer cannot access admin
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        // 5. Place COD order with idempotency key
        String clientKey = "key-" + System.currentTimeMillis();
        MvcResult orderRes = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "customerName", "Zainab Tariq",
                                "customerEmail", email,
                                "customerPhone", "03001234567",
                                "city", "Lahore",
                                "deliveryAddress", "House 14, Block C, Gulberg III",
                                "paymentMethod", "COD",
                                "clientOrderKey", clientKey
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderNumber", startsWith("PLS-")))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.totalAmount").value(49000.00))
                .andReturn();

        JsonNode orderJson = objectMapper.readTree(orderRes.getResponse().getContentAsString());
        long orderId = orderJson.get("id").asLong();
        String orderNumber = orderJson.get("orderNumber").asText();

        // 6. Duplicate submission returns same order
        mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "customerName", "Zainab Tariq",
                                "customerEmail", email,
                                "customerPhone", "03001234567",
                                "city", "Lahore",
                                "deliveryAddress", "House 14, Block C, Gulberg III",
                                "paymentMethod", "COD",
                                "clientOrderKey", clientKey
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderNumber").value(orderNumber));

        // 7. Stock was decremented
        mockMvc.perform(get("/api/products/slug/pulse-one"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stockQuantity").value(initialStock - 2));

        // 8. Order tracking works with orderNumber + email
        mockMvc.perform(get("/api/orders/track")
                        .param("orderNumber", orderNumber)
                        .param("email", email))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"));

        // 9. Admin login & cancel order restores stock
        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@pulseaudio.pk",
                                "password", "PulseAdmin@2026"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("ADMIN"))
                .andReturn();

        String adminToken = objectMapper.readTree(adminLogin.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(put("/api/admin/orders/" + orderId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "CANCELLED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        mockMvc.perform(get("/api/products/slug/pulse-one"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stockQuantity").value(initialStock));
    }
}

