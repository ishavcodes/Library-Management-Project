# Library Book Management System

A web application to manage library books, members, and book issues.  
Built as a personal project to practice **Spring Boot**, **REST APIs**, and **MySQL relationships**.

---

## What This Project Does

- Dashboard with total Books, Members, Issued, and Overdue count
- Add, Edit, Delete, and Search Books
- Add, Edit, Delete, and Search Members
- Issue a book to a member with a due date
- Return a book with one click
- Overdue books are highlighted separately

---

## Tech Stack

- **Backend:** Java 17, Spring Boot 3.2, Spring Data JPA
- **Database:** MySQL
- **Frontend:** HTML, CSS, JavaScript (Vanilla)
- **Build Tool:** Maven

---

## What I Learned Building This

- How to handle relationships between tables using Foreign Keys and JPA (`@ManyToOne`)
- Tracking available copies of a book when it's issued or returned
- Writing custom queries to fetch overdue records based on date comparison
- Managing multiple entities (Books, Members, IssuedBooks) in a single Spring Boot project
- Connecting a single-page frontend to a REST backend using Fetch API

---

## Project Structure

```
library-management/
├── src/main/java/com/library/
│   ├── model/            # Book, Member, IssuedBook entities
│   ├── repository/       # JPA Repositories
│   ├── service/          # Business Logic
│   ├── controller/       # REST API Endpoints
│   └── LibraryManagementApplication.java
├── src/main/resources/
│   ├── application.properties
│   └── static/
│       └── index.html    # Frontend (single page)
└── pom.xml
```

---

## How to Run Locally

**Requirements:** Java 17, Maven, MySQL

**1. Clone the repo**
```bash
git clone https://github.com/ishavcodes/library-management.git
cd library-management
```

**2. Create the database**
```sql
CREATE DATABASE library_db;
USE library_db;

CREATE TABLE books (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  author VARCHAR(100) NOT NULL,
  isbn VARCHAR(50) UNIQUE NOT NULL,
  category VARCHAR(100) NOT NULL,
  total_copies INT NOT NULL DEFAULT 1,
  available_copies INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE members (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  phone VARCHAR(15) NOT NULL,
  membership_id VARCHAR(50) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE issued_books (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  book_id BIGINT NOT NULL,
  member_id BIGINT NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE,
  status VARCHAR(20) DEFAULT 'ISSUED',
  FOREIGN KEY (book_id) REFERENCES books(id),
  FOREIGN KEY (member_id) REFERENCES members(id)
);
```

**3. Update your MySQL credentials in `application.properties`**
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/library_db
spring.datasource.username=root
spring.datasource.password=your_password
```

**4. Run**
```bash
mvn spring-boot:run
```

**5. Open browser**
```
http://localhost:8080
```

---

## Author

**Isha**  
B.Tech CSE, 2025 Fresher  
[GitHub](https://github.com/ishavcodes) • [LinkedIn](https://linkedin.com/in/isha-v-codes)
