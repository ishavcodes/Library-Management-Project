package com.library.service;

import com.library.model.*;
import com.library.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LibraryService {

    private final BookRepository bookRepo;
    private final MemberRepository memberRepo;
    private final IssuedBookRepository issuedRepo;

    // ===== BOOKS =====
    public List<Book> getAllBooks() { return bookRepo.findAll(); }

    public Book getBook(Long id) {
        return bookRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Book not found"));
    }

    public Book addBook(Book book) {
        book.setAvailableCopies(book.getTotalCopies());
        return bookRepo.save(book);
    }

    public Book updateBook(Long id, Book updated) {
        Book book = getBook(id);
        book.setTitle(updated.getTitle());
        book.setAuthor(updated.getAuthor());
        book.setIsbn(updated.getIsbn());
        book.setCategory(updated.getCategory());
        book.setTotalCopies(updated.getTotalCopies());
        return bookRepo.save(book);
    }

    public void deleteBook(Long id) { 
        issuedRepo.deleteByBookId(id);
        bookRepo.deleteById(id); 
    }

    public List<Book> searchBooks(String query) {
        return bookRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(
            query, query);
    }

    // ===== MEMBERS =====
    public List<Member> getAllMembers() { return memberRepo.findAll(); }

    public Member getMember(Long id) {
        return memberRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Member not found"));
    }

    public Member addMember(Member member) {
        return memberRepo.save(member);
    }

    public Member updateMember(Long id, Member updated) {
        Member member = getMember(id);
        member.setName(updated.getName());
        member.setEmail(updated.getEmail());
        member.setPhone(updated.getPhone());
        member.setMembershipId(updated.getMembershipId());
        return memberRepo.save(member);
    }

    public void deleteMember(Long id) { 
        issuedRepo.deleteByMemberId(id);
        memberRepo.deleteById(id); 
    }

    public List<Member> searchMembers(String name) {
        return memberRepo.findByNameContainingIgnoreCase(name);
    }

    // ===== ISSUE/RETURN =====
    public IssuedBook issueBook(Long bookId, Long memberId, LocalDate dueDate) {
        Book book = getBook(bookId);
        if (book.getAvailableCopies() <= 0)
            throw new RuntimeException("No copies available!");
        Member member = getMember(memberId);
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepo.save(book);
        IssuedBook issued = new IssuedBook();
        issued.setBook(book);
        issued.setMember(member);
        issued.setIssueDate(LocalDate.now());
        issued.setDueDate(dueDate);
        issued.setStatus("ISSUED");
        return issuedRepo.save(issued);
    }

    public IssuedBook returnBook(Long issuedId) {
        IssuedBook issued = issuedRepo.findById(issuedId)
            .orElseThrow(() -> new RuntimeException("Record not found"));
        issued.setReturnDate(LocalDate.now());
        issued.setStatus("RETURNED");
        Book book = issued.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepo.save(book);
        return issuedRepo.save(issued);
    }

    public List<IssuedBook> getAllIssued() {
        return issuedRepo.findByStatus("ISSUED");
    }

    public List<IssuedBook> getOverdue() {
        return issuedRepo.findByDueDateBeforeAndStatus(LocalDate.now(), "ISSUED");
    }

    public List<IssuedBook> getMemberHistory(Long memberId) {
        return issuedRepo.findByMemberId(memberId);
    }

    // ===== DASHBOARD STATS =====
    public long totalBooks() { return bookRepo.count(); }
    public long totalMembers() { return memberRepo.count(); }
    public long totalIssued() { return issuedRepo.findByStatus("ISSUED").size(); }
    public long totalOverdue() { return getOverdue().size(); }
}