package com.pulse.controller;

import com.pulse.dto.AuthDtos.UserSummary;
import com.pulse.entity.Address;
import com.pulse.entity.User;
import com.pulse.exception.ApiException;
import com.pulse.repository.AddressRepository;
import com.pulse.repository.UserRepository;
import com.pulse.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/account")
public class AccountController {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;

    public AccountController(UserRepository userRepository, AddressRepository addressRepository) {
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
    }

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 120) String fullName,
            @Size(max = 30) String phone
    ) {}

    public record AddressRequest(
            @NotBlank @Size(max = 60) String label,
            @NotBlank @Size(max = 120) String recipientName,
            @NotBlank @Size(max = 30) String phone,
            @NotBlank @Size(max = 100) String city,
            @NotBlank @Size(max = 300) String addressLine,
            @Size(max = 20) String postalCode,
            boolean isDefault
    ) {}

    public record AddressDto(
            Long id, String label, String recipientName, String phone,
            String city, String addressLine, String postalCode, boolean isDefault
    ) {}

    @GetMapping("/profile")
    public ResponseEntity<UserSummary> getProfile(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(AuthService.toSummary(user));
    }

    @PutMapping("/profile")
    @Transactional
    public ResponseEntity<UserSummary> updateProfile(Authentication auth, @Valid @RequestBody UpdateProfileRequest req) {
        User user = getUser(auth);
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone() != null ? req.phone().trim() : null);
        return ResponseEntity.ok(AuthService.toSummary(userRepository.save(user)));
    }

    @GetMapping("/addresses")
    public ResponseEntity<List<AddressDto>> getAddresses(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(user.getId())
                .stream().map(this::toDto).toList());
    }

    @PostMapping("/addresses")
    @Transactional
    public ResponseEntity<AddressDto> addAddress(Authentication auth, @Valid @RequestBody AddressRequest req) {
        User user = getUser(auth);
        if (req.isDefault()) {
            clearDefaults(user.getId());
        }
        Address a = new Address();
        a.setUser(user);
        applyAddress(a, req);
        return ResponseEntity.ok(toDto(addressRepository.save(a)));
    }

    @PutMapping("/addresses/{id}")
    @Transactional
    public ResponseEntity<AddressDto> updateAddress(
            Authentication auth, @PathVariable Long id, @Valid @RequestBody AddressRequest req) {
        User user = getUser(auth);
        Address a = addressRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Address not found"));
        if (req.isDefault()) {
            clearDefaults(user.getId());
        }
        applyAddress(a, req);
        return ResponseEntity.ok(toDto(addressRepository.save(a)));
    }

    @DeleteMapping("/addresses/{id}")
    @Transactional
    public ResponseEntity<Void> deleteAddress(Authentication auth, @PathVariable Long id) {
        User user = getUser(auth);
        Address a = addressRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Address not found"));
        addressRepository.delete(a);
        return ResponseEntity.noContent().build();
    }

    private void clearDefaults(Long userId) {
        List<Address> all = addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId);
        for (Address existing : all) {
            if (existing.isDefault()) {
                existing.setDefault(false);
                addressRepository.save(existing);
            }
        }
    }

    private void applyAddress(Address a, AddressRequest req) {
        a.setLabel(req.label().trim());
        a.setRecipientName(req.recipientName().trim());
        a.setPhone(req.phone().trim());
        a.setCity(req.city().trim());
        a.setAddressLine(req.addressLine().trim());
        a.setPostalCode(req.postalCode() != null ? req.postalCode().trim() : null);
        a.setDefault(req.isDefault());
    }

    private AddressDto toDto(Address a) {
        return new AddressDto(a.getId(), a.getLabel(), a.getRecipientName(), a.getPhone(),
                a.getCity(), a.getAddressLine(), a.getPostalCode(), a.isDefault());
    }

    private User getUser(Authentication auth) {
        return userRepository.findByEmailIgnoreCase(auth.getName())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}

