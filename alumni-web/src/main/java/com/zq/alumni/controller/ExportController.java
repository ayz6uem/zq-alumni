package com.zq.alumni.controller;

import com.zq.alumni.entity.dto.AlumniQueryDTO;
import com.zq.alumni.service.AuthService;
import com.zq.alumni.service.ExcelExportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Tag(name = "导出管理", description = "数据导出相关接口")
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ExportController {

    private final ExcelExportService excelExportService;
    private final AuthService authService;

    @Operation(summary = "导出校友通讯录")
    @GetMapping("/alumni/export")
    public void exportAlumni(AlumniQueryDTO query, HttpServletResponse response) throws IOException {
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setCharacterEncoding("utf-8");
        String fileName = URLEncoder.encode("校友通讯录", StandardCharsets.UTF_8).replaceAll("\\+", "%20");
        response.setHeader("Content-disposition", "attachment;filename*=utf-8''" + fileName + ".xlsx");

        Long userId = authService.getCurrentUserId();
        excelExportService.exportAlumni(query, response.getOutputStream(), userId);
    }
}
