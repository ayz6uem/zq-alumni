package com.zq.alumni.entity.dto;

import com.zq.alumni.entity.enums.Industry;
import lombok.Data;

@Data
public class AlumniSimpleVO {

    private Long id;

    private String name;

    private String avatar;

    private Integer graduationYear;

    private String college;

    private String major;

    private String currentCompany;

    private String currentPosition;

    private Industry industry;

    private String currentCity;
}
