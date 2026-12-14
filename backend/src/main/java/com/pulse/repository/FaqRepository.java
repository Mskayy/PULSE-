package com.pulse.repository;

import com.pulse.entity.Faq;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FaqRepository extends JpaRepository<Faq, Long> {
    List<Faq> findByActiveTrueOrderByDisplayOrderAscIdAsc();
    List<Faq> findAllByOrderByDisplayOrderAscIdAsc();
}

