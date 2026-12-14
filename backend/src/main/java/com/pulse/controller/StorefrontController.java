package com.pulse.controller;

import com.pulse.entity.*;
import com.pulse.exception.ApiException;
import com.pulse.repository.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class StorefrontController {

    private final BannerRepository bannerRepository;
    private final FaqRepository faqRepository;
    private final PolicyRepository policyRepository;
    private final StoreSettingRepository storeSettingRepository;
    private final ContactMessageRepository contactMessageRepository;
    private final NewsletterSubscriberRepository subscriberRepository;

    public StorefrontController(
            BannerRepository bannerRepository,
            FaqRepository faqRepository,
            PolicyRepository policyRepository,
            StoreSettingRepository storeSettingRepository,
            ContactMessageRepository contactMessageRepository,
            NewsletterSubscriberRepository subscriberRepository) {
        this.bannerRepository = bannerRepository;
        this.faqRepository = faqRepository;
        this.policyRepository = policyRepository;
        this.storeSettingRepository = storeSettingRepository;
        this.contactMessageRepository = contactMessageRepository;
        this.subscriberRepository = subscriberRepository;
    }

    public record ContactRequest(
            @NotBlank(message = "Name is required") @Size(max = 120) String name,
            @NotBlank(message = "Email is required") @Email String email,
            @NotBlank(message = "Subject is required") @Size(max = 200) String subject,
            @NotBlank(message = "Message is required") @Size(max = 3000) String message
    ) {}

    public record NewsletterRequest(
            @NotBlank(message = "Email is required") @Email(message = "Please enter a valid email address") String email
    ) {}

    @GetMapping("/storefront/banners")
    public ResponseEntity<List<Banner>> getActiveBanners() {
        return ResponseEntity.ok(bannerRepository.findByActiveTrueOrderByIdDesc());
    }

    @GetMapping("/storefront/faqs")
    public ResponseEntity<List<Faq>> getFaqs() {
        return ResponseEntity.ok(faqRepository.findByActiveTrueOrderByDisplayOrderAscIdAsc());
    }

    @GetMapping("/storefront/policies/{slug}")
    public ResponseEntity<Policy> getPolicy(@PathVariable String slug) {
        Policy p = policyRepository.findBySlug(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Policy not found"));
        return ResponseEntity.ok(p);
    }

    @GetMapping("/storefront/settings")
    public ResponseEntity<Map<String, String>> getSettings() {
        Map<String, String> map = storeSettingRepository.findAll().stream()
                .collect(Collectors.toMap(StoreSetting::getSettingKey, StoreSetting::getSettingValue));
        return ResponseEntity.ok(map);
    }

    @PostMapping("/contact")
    public ResponseEntity<Map<String, String>> submitContact(@Valid @RequestBody ContactRequest req) {
        ContactMessage msg = new ContactMessage();
        msg.setName(req.name().trim());
        msg.setEmail(req.email().trim().toLowerCase());
        msg.setSubject(req.subject().trim());
        msg.setMessage(req.message().trim());
        msg.setStatus(ContactMessage.Status.NEW);
        contactMessageRepository.save(msg);
        return ResponseEntity.ok(Map.of("message", "Thank you for reaching out. Your message has been received."));
    }

    @PostMapping("/newsletter/subscribe")
    public ResponseEntity<Map<String, Object>> subscribe(@Valid @RequestBody NewsletterRequest req) {
        String email = req.email().trim().toLowerCase();
        var existing = subscriberRepository.findByEmailIgnoreCase(email);
        if (existing.isPresent()) {
            return ResponseEntity.ok(Map.of(
                    "alreadySubscribed", true,
                    "message", "This email is already subscribed to PULSE updates."
            ));
        }
        NewsletterSubscriber sub = new NewsletterSubscriber();
        sub.setEmail(email);
        sub.setActive(true);
        subscriberRepository.save(sub);
        return ResponseEntity.ok(Map.of(
                "alreadySubscribed", false,
                "message", "Welcome to PULSE. You are now subscribed."
        ));
    }
}

