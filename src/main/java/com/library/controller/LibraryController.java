package com.library.controller;

import com.library.model.*;
import com.library.service.LibraryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class LibraryController {

    private final LibraryService libraryService;

    // DASHBOARD
    @GetMapping("/dashboard")
    public Map<String, Long> getDashboard() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("totalBooks", libraryService.totalBooks());
        stats.put("totalMembers", libraryService.totalMembers());
        stats.put("totalIssued", libraryService.totalIssued());
        stats.put("totalOverdue", libraryService.totalOverdue());
        return stats;
    }

    // BOOKS
    @GetMapping("/books")
    public List<Book> getAllBooks() { return libraryService.getAllBooks(); }

    @GetMapping("/books/{id}")
    public Book getBook(@PathVariable Long id) { return libraryService.getBook(id); }

    @PostMapping("/books")
    public Book addBook(@RequestBody Book book) { return libraryService.addBook(book); }

    @PutMapping("/books/{id}")
    public Book updateBook(@PathVariable Long id, @RequestBody Book book) {
        return libraryService.updateBook(id, book);
    }

    @DeleteMapping("/books/{id}")
    public ResponseEntity<?> deleteBook(@PathVariable Long id) {
        libraryService.deleteBook(id);
        return ResponseEntity.ok("Deleted");
    }

    @GetMapping("/books/search")
    public List<Book> searchBooks(@RequestParam String query) {
        return libraryService.searchBooks(query);
    }

    // MEMBERS
    @GetMapping("/members")
    public List<Member> getAllMembers() { return libraryService.getAllMembers(); }

    @GetMapping("/members/{id}")
    public Member getMember(@PathVariable Long id) { return libraryService.getMember(id); }

    @PostMapping("/members")
    public Member addMember(@RequestBody Member member) {
        return libraryService.addMember(member);
    }

    @PutMapping("/members/{id}")
    public Member updateMember(@PathVariable Long id, @RequestBody Member member) {
        return libraryService.updateMember(id, member);
    }

    @DeleteMapping("/members/{id}")
    public ResponseEntity<?> deleteMember(@PathVariable Long id) {
        libraryService.deleteMember(id);
        return ResponseEntity.ok("Deleted");
    }

    @GetMapping("/members/search")
    public List<Member> searchMembers(@RequestParam String name) {
        return libraryService.searchMembers(name);
    }

    // ISSUE / RETURN
    @PostMapping("/issue")
    public IssuedBook issueBook(@RequestBody Map<String, String> body) {
        Long bookId = Long.parseLong(body.get("bookId"));
        Long memberId = Long.parseLong(body.get("memberId"));
        LocalDate dueDate = LocalDate.parse(body.get("dueDate"));
        return libraryService.issueBook(bookId, memberId, dueDate);
    }

    @PutMapping("/return/{id}")
    public IssuedBook returnBook(@PathVariable Long id) {
        return libraryService.returnBook(id);
    }

    @GetMapping("/issued")
    public List<IssuedBook> getAllIssued() { return libraryService.getAllIssued(); }

    @GetMapping("/overdue")
    public List<IssuedBook> getOverdue() { return libraryService.getOverdue(); }

    @GetMapping("/members/{id}/history")
    public List<IssuedBook> getMemberHistory(@PathVariable Long id) {
        return libraryService.getMemberHistory(id);
    }
}