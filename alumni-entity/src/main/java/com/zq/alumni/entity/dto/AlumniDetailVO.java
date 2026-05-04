package com.zq.alumni.entity.dto;

import com.zq.alumni.entity.enums.AlumniStatus;
import com.zq.alumni.entity.enums.Degree;
import com.zq.alumni.entity.enums.Industry;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class AlumniDetailVO {

    private Long id;

    private String name;

    private String gender;

    private LocalDate birthday;

    private Integer enrollmentYear;

    private Integer graduationYear;

    private String college;

    private String major;

    private Degree degree;

    private String studentId;

    private String email;

    private String phone;

    private String wechat;

    private String linkedin;

    private String currentCompany;

    private String currentPosition;

    private String currentCity;

    private String currentCountry;

    private Industry industry;

    private String avatar;

    private String bio;

    private AlumniStatus status;

    private List<EducationHistoryDTO> educationHistories;

    private List<CareerHistoryDTO> careerHistories;
}
