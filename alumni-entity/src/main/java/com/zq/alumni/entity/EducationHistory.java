package com.zq.alumni.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zq.alumni.entity.enums.Degree;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("education_history")
public class EducationHistory {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long alumniId;

    private String school;

    private String college;

    private String major;

    private Degree degree;

    private Integer enrollmentYear;

    private Integer graduationYear;

    private String dissertation;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
