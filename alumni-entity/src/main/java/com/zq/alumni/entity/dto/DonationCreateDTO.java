package com.zq.alumni.entity.dto;

import com.zq.alumni.entity.enums.DonationPurpose;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class DonationCreateDTO {

    @NotBlank(message = "捐赠项目不能为空")
    private String projectName;

    @NotNull(message = "捐赠金额不能为空")
    @DecimalMin(value = "0.01", message = "捐赠金额不能少于0.01")
    private BigDecimal amount;

    private DonationPurpose purpose;

    private String paymentMethod;
}
