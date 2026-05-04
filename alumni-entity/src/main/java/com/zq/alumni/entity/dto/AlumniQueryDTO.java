package com.zq.alumni.entity.dto;

import com.zq.alumni.entity.enums.Industry;
import lombok.Data;

@Data
public class AlumniQueryDTO {

    private String name;

    private Integer graduationYear;

    private String college;

    private String major;

    private Industry industry;

    private String currentCity;

    private String currentCompany;

    private Integer page = 1;

    private Integer size = 10;
}
