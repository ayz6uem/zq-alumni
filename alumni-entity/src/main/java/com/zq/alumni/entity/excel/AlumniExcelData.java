package com.zq.alumni.entity.excel;

import com.alibaba.excel.annotation.ExcelProperty;
import com.alibaba.excel.annotation.write.style.ColumnWidth;
import lombok.Data;

@Data
@ColumnWidth(20)
public class AlumniExcelData {

    @ExcelProperty("姓名")
    private String name;

    @ExcelProperty("性别")
    private String gender;

    @ExcelProperty("入学年份")
    private Integer enrollmentYear;

    @ExcelProperty("毕业年份")
    private Integer graduationYear;

    @ExcelProperty("学院")
    private String college;

    @ExcelProperty("专业")
    private String major;

    @ExcelProperty("学位")
    private String degree;

    @ExcelProperty("学号")
    private String studentId;

    @ExcelProperty("邮箱")
    private String email;

    @ExcelProperty("手机号")
    private String phone;

    @ExcelProperty("微信")
    private String wechat;

    @ExcelProperty("LinkedIn")
    private String linkedin;

    @ExcelProperty("当前公司")
    private String currentCompany;

    @ExcelProperty("当前职位")
    private String currentPosition;

    @ExcelProperty("所在城市")
    private String currentCity;

    @ExcelProperty("所在国家")
    private String currentCountry;

    @ExcelProperty("行业")
    private String industry;

    @ExcelProperty("审核状态")
    private String status;
}
