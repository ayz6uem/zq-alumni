package com.zq.alumni.controller;

import com.zq.alumni.common.result.PageResult;
import com.zq.alumni.common.result.Result;
import com.zq.alumni.entity.dto.*;
import com.zq.alumni.entity.enums.AlumniStatus;
import com.zq.alumni.service.AlumniService;
import com.zq.alumni.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@Tag(name = "校友管理", description = "校友信息相关接口")
@RestController
@RequestMapping("/api/alumni")
@RequiredArgsConstructor
public class AlumniController {

    private final AlumniService alumniService;
    private final AuthService authService;

    @Operation(summary = "校友注册")
    @PostMapping("/register")
    public Result<Long> register(@Valid @RequestBody AlumniRegisterDTO dto) {
        Long alumniId = alumniService.register(dto);
        return Result.success(alumniId, "注册成功，请等待审核");
    }

    @Operation(summary = "更新个人信息")
    @PutMapping("/profile")
    public Result<Void> updateProfile(@RequestBody AlumniUpdateDTO dto) {
        Long userId = authService.getCurrentUserId();
        alumniService.updateProfile(userId, dto);
        return Result.success();
    }

    @Operation(summary = "获取我的信息")
    @GetMapping("/profile/mine")
    public Result<AlumniDetailVO> getMyProfile() {
        Long userId = authService.getCurrentUserId();
        AlumniDetailVO profile = alumniService.getMyProfile(userId);
        return Result.success(profile);
    }

    @Operation(summary = "搜索校友")
    @GetMapping
    public Result<PageResult<AlumniSimpleVO>> searchAlumni(AlumniQueryDTO query) {
        Long userId = authService.getCurrentUserId();
        PageResult<AlumniSimpleVO> result = alumniService.searchAlumni(query, userId);
        return Result.success(result);
    }

    @Operation(summary = "获取校友详情")
    @GetMapping("/{id}")
    public Result<AlumniDetailVO> getAlumniDetail(@PathVariable Long id) {
        Long userId = authService.getCurrentUserId();
        AlumniDetailVO alumni = alumniService.getAlumniDetail(id, userId);
        return Result.success(alumni);
    }

    @Operation(summary = "审核校友")
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/review")
    public Result<Void> reviewAlumni(
            @PathVariable Long id,
            @RequestParam AlumniStatus status,
            @RequestParam(required = false) String comment) {
        alumniService.reviewAlumni(id, status, comment);
        return Result.success();
    }

    @Operation(summary = "同届校友推荐")
    @GetMapping("/recommend/same-year")
    public Result<PageResult<AlumniSimpleVO>> getSameGraduationYear(
            @RequestParam Long graduationYear,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        PageResult<AlumniSimpleVO> result = alumniService.getSameGraduationYear(graduationYear, page, size);
        return Result.success(result);
    }

    @Operation(summary = "同院系校友推荐")
    @GetMapping("/recommend/same-college")
    public Result<PageResult<AlumniSimpleVO>> getSameCollegeMajor(
            @RequestParam String college,
            @RequestParam String major,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        PageResult<AlumniSimpleVO> result = alumniService.getSameCollegeMajor(college, major, page, size);
        return Result.success(result);
    }
}
