package com.zq.alumni.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zq.alumni.entity.enums.AlumniStatus;
import com.zq.alumni.entity.enums.Degree;
import com.zq.alumni.entity.enums.Industry;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("alumni_profile")
public class AlumniProfile {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String name;

    private String gender;

    private LocalDate birthday;

    private Integer enrollmentYear;

    private Integer graduationYear;

    private String college;

    private String major;

    private Degree degree;

    private String studentId;

    private String email;

    private String phone;

    private String wechat;

    private String linkedin;

    private String currentCompany;

    private String currentPosition;

    private String currentCity;

    private String currentCountry;

    private Industry industry;

    private String avatar;

    private String bio;

    private AlumniStatus status;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
