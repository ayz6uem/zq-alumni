package com.zq.alumni.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zq.alumni.entity.enums.ActivityStatus;
import com.zq.alumni.entity.enums.ActivityType;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("alumni_activity")
public class AlumniActivity {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String title;

    private String description;

    private ActivityType type;

    private String location;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private Long organizerId;

    private Integer maxParticipants;

    private Integer currentParticipants;

    private ActivityStatus status;

    private String coverImage;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
