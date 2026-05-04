package com.zq.alumni.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("alumni_class")
public class AlumniClass {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String name;

    private Integer enrollmentYear;

    private String college;

    private String major;

    private String counselorName;

    private Long classMonitorId;

    private Integer memberCount;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
