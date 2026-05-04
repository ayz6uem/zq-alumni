package com.zq.alumni.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("donation_certificate")
public class DonationCertificate {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long donationId;

    private Long alumniId;

    private String certificateNo;

    private String projectName;

    private java.math.BigDecimal amount;

    private LocalDateTime issuedAt;

    private String pdfUrl;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableLogic
    private Integer deleted;
}
