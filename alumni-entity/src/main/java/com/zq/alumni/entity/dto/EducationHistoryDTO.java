package com.zq.alumni.entity.dto;

import com.zq.alumni.entity.enums.Degree;
import lombok.Data;

@Data
public class EducationHistoryDTO {

    private Long id;

    private String school;

    private String college;

    private String major;

    private Degree degree;

    private Integer enrollmentYear;

    private Integer graduationYear;

    private String dissertation;
}
