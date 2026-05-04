package com.zq.alumni.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zq.alumni.entity.enums.Industry;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("career_history")
public class CareerHistory {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long alumniId;

    private String company;

    private String position;

    private Industry industry;

    private LocalDate startDate;

    private LocalDate endDate;

    private String description;

    private Boolean isCurrent;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
