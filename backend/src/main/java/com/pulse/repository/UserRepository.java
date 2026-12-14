package com.pulse.repository;

import com.pulse.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByRole(User.Role role);
    long countByRole(User.Role role);
    Page<User> findByRoleAndFullNameContainingIgnoreCaseOrRoleAndEmailContainingIgnoreCase(
            User.Role role1, String name, User.Role role2, String email, Pageable pageable);
    Page<User> findByRole(User.Role role, Pageable pageable);
}

