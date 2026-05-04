package com.zq.alumni.entity.dto;

import com.zq.alumni.entity.enums.Industry;
import lombok.Data;

import java.time.LocalDate;

@Data
public class CareerHistoryDTO {

    private Long id;

    private String company;

    private String position;

    private Industry industry;

    private LocalDate startDate;

    private LocalDate endDate;

    private String description;

    private Boolean isCurrent;
}
