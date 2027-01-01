package com.campusorbit.campusorbit_backend.dto;

import com.campusorbit.campusorbit_backend.entity.Student;

public class StudentResponse {

    private Long id;
    private String name;
    private String email;
    private String program;
    private String department;
    private String year;
    private String roll;

    public StudentResponse(Student student) {
        this.id = student.getId();
        this.name = student.getName();
        this.email = student.getEmail();
        this.program = student.getProgram();
        this.department = student.getDepartment();
        this.year = student.getYear();
        this.roll = student.getRoll();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getProgram() {
        return program;
    }

    public String getDepartment() {
        return department;
    }

    public String getYear() {
        return year;
    }

    public String getRoll() {
        return roll;
    }
}