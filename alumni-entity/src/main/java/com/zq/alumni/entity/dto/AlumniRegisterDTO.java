package com.zq.alumni.entity.dto;

import com.zq.alumni.entity.enums.Degree;
import com.zq.alumni.entity.enums.Industry;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class AlumniRegisterDTO {

    @NotBlank(message = "姓名不能为空")
    private String name;

    private String gender;

    private LocalDate birthday;

    @NotNull(message = "入学年份不能为空")
    private Integer enrollmentYear;

    @NotNull(message = "毕业年份不能为空")
    private Integer graduationYear;

    @NotBlank(message = "学院不能为空")
    private String college;

    @NotBlank(message = "专业不能为空")
    private String major;

    private Degree degree;

    @NotBlank(message = "学号不能为空")
    private String studentId;

    @Email(message = "邮箱格式不正确")
    @NotBlank(message = "邮箱不能为空")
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

    private List<EducationHistoryDTO> educationHistories;

    private List<CareerHistoryDTO> careerHistories;

    @NotBlank(message = "用户名不能为空")
    private String username;

    @NotBlank(message = "密码不能为空")
    @Size(min = 6, message = "密码长度不能少于6位")
    private String password;
}
