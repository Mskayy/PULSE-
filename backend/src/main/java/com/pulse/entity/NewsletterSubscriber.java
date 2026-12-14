package com.pulse.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "newsletter_subscribers")
public class NewsletterSubscriber {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 190)
    private String email;

    @Column(name = "subscribed_at", nullable = false, updatable = false)
    private Instant subscribedAt = Instant.now();

    @Column(nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Instant getSubscribedAt() { return subscribedAt; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}

