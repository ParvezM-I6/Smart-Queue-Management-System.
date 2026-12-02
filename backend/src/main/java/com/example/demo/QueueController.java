
package com.example.demo;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = "*")
public class QueueController {

    private final StudentRepository repository;

    public QueueController(StudentRepository repository) {
        this.repository = repository;
    }

    // TEST API
    @GetMapping("/hello")
    public String hello() {
        return "Smart Q Backend Working!";
    }

    // STUDENT JOINS QUEUE
    @PostMapping("/api/queue/join")
    public ResponseEntity<?> joinQueue(
            @RequestBody Map<String, String> request) {

        String name = request.get("name");

        if (name == null || name.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please enter your name"));
        }

        Student student = new Student(0, name.trim(), "WAITING");

        Student savedStudent = repository.save(student);

        return ResponseEntity.ok(savedStudent);
    }

    // GET ALL STUDENTS
    @GetMapping("/api/queue")
    public List<Student> getQueue() {
        return repository.findAll();
    }

    // ADMIN CALLS NEXT STUDENT
    @PostMapping("/api/queue/call-next")
    public ResponseEntity<?> callNext() {

        List<Student> students = repository.findAll();

        for (Student student : students) {
            if (student.getStatus().equals("CALLED")) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message",
                                "Please serve the current student first"));
            }
        }

        for (Student student : students) {

            if (student.getStatus().equals("WAITING")) {

                student.setStatus("CALLED");

                repository.save(student);

                return ResponseEntity.ok(student);
            }
        }

        return ResponseEntity.badRequest()
                .body(Map.of("message", "No students waiting"));
    }

    // MARK STUDENT AS SERVED
    @PostMapping("/api/queue/serve")
    public ResponseEntity<?> markServed() {

        List<Student> students = repository.findAll();

        for (Student student : students) {

            if (student.getStatus().equals("CALLED")) {

                student.setStatus("SERVED");

                repository.save(student);

                return ResponseEntity.ok(student);
            }
        }

        return ResponseEntity.badRequest()
                .body(Map.of("message",
                        "No student is currently being served"));
    }

    // CANCEL TOKEN
    @DeleteMapping("/api/queue/{token}")
    public ResponseEntity<?> cancelToken(@PathVariable int token) {

        return repository.findById(token)
                .filter(student -> student.getStatus().equals("WAITING"))
                .map(student -> {
                    student.setStatus("CANCELLED");
                    repository.save(student);
                    return ResponseEntity.ok((Object) student);
                })
                .orElseGet(() -> ResponseEntity.badRequest()
                        .body(Map.of("message",
                                "Token not found or cannot be cancelled")));
    }
}
