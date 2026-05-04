package com.zq.alumni.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zq.alumni.entity.enums.RegistrationStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("activity_registration")
public class ActivityRegistration {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long activityId;

    private Long alumniId;

    private RegistrationStatus status;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime registeredAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
