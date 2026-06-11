package com.library.repository;

import com.library.model.IssuedBook;

import jakarta.transaction.Transactional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface IssuedBookRepository extends JpaRepository<IssuedBook, Long> {
    List<IssuedBook> findByStatus(String status);
    List<IssuedBook> findByMemberId(Long memberId);
    List<IssuedBook> findByDueDateBeforeAndStatus(LocalDate date, String status);
    boolean existsByBookIdAndMemberIdAndStatus(Long bookId, Long memberId, String status);

    @Transactional
    void deleteByBookId(Long bookId);

    @Transactional
    void deleteByMemberId(Long memberId);
}