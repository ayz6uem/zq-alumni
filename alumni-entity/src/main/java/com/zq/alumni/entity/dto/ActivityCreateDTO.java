package com.zq.alumni.entity.dto;

import com.zq.alumni.entity.enums.ActivityType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ActivityCreateDTO {

    @NotBlank(message = "活动标题不能为空")
    private String title;

    private String description;

    private ActivityType type;

    private String location;

    @NotNull(message = "开始时间不能为空")
    private LocalDateTime startTime;

    @NotNull(message = "结束时间不能为空")
    private LocalDateTime endTime;

    private Integer maxParticipants;

    private String coverImage;
}
