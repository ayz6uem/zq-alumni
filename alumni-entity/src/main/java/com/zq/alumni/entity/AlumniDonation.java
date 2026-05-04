package com.zq.alumni.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zq.alumni.entity.enums.DonationPurpose;
import com.zq.alumni.entity.enums.DonationStatus;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("alumni_donation")
public class AlumniDonation {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long alumniId;

    private String projectName;

    private BigDecimal amount;

    private DonationPurpose purpose;

    private String paymentMethod;

    private DonationStatus status;

    private LocalDateTime donatedAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
