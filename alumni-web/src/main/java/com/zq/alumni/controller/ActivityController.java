package com.zq.alumni.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zq.alumni.common.result.Result;
import com.zq.alumni.entity.ActivityRegistration;
import com.zq.alumni.entity.AlumniActivity;
import com.zq.alumni.entity.dto.ActivityCreateDTO;
import com.zq.alumni.entity.enums.ActivityStatus;
import com.zq.alumni.service.ActivityService;
import com.zq.alumni.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "活动管理", description = "活动相关接口")
@RestController
@RequestMapping("/api/activities")
@RequiredArgsConstructor
public class ActivityController {

    private final ActivityService activityService;
    private final AuthService authService;

    @Operation(summary = "创建活动")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public Result<AlumniActivity> createActivity(@Valid @RequestBody ActivityCreateDTO dto) {
        Long organizerId = authService.getCurrentUserId();
        AlumniActivity activity = activityService.createActivity(dto, organizerId);
        return Result.success(activity);
    }

    @Operation(summary = "获取活动列表")
    @GetMapping
    public Result<Page<AlumniActivity>> getActivityList(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) ActivityStatus status) {
        Page<AlumniActivity> result = activityService.getActivityPage(page, size, status);
        return Result.success(result);
    }

    @Operation(summary = "获取活动详情")
    @GetMapping("/{id}")
    public Result<AlumniActivity> getActivityDetail(@PathVariable Long id) {
        AlumniActivity activity = activityService.getActivityById(id);
        return Result.success(activity);
    }

    @Operation(summary = "更新活动状态")
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/status")
    public Result<Void> updateActivityStatus(@PathVariable Long id, @RequestParam ActivityStatus status) {
        activityService.updateActivityStatus(id, status);
        return Result.success();
    }

    @Operation(summary = "活动报名")
    @PostMapping("/{id}/register")
    public Result<Void> registerActivity(@PathVariable Long id) {
        Long alumniId = authService.getCurrentUserId();
        activityService.registerActivity(id, alumniId);
        return Result.success(null, "报名成功");
    }

    @Operation(summary = "取消报名")
    @PostMapping("/{id}/cancel")
    public Result<Void> cancelRegistration(@PathVariable Long id) {
        Long alumniId = authService.getCurrentUserId();
        activityService.cancelRegistration(id, alumniId);
        return Result.success();
    }

    @Operation(summary = "活动签到")
    @PostMapping("/{id}/checkin")
    public Result<Void> checkIn(@PathVariable Long id) {
        Long alumniId = authService.getCurrentUserId();
        activityService.checkIn(id, alumniId);
        return Result.success(null, "签到成功");
    }

    @Operation(summary = "获取活动报名列表")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{id}/registrations")
    public Result<List<ActivityRegistration>> getActivityRegistrations(@PathVariable Long id) {
        List<ActivityRegistration> registrations = activityService.getActivityRegistrations(id);
        return Result.success(registrations);
    }

    @Operation(summary = "获取我的活动报名")
    @GetMapping("/my")
    public Result<List<ActivityRegistration>> getMyRegistrations() {
        Long alumniId = authService.getCurrentUserId();
        List<ActivityRegistration> registrations = activityService.getMyRegistrations(alumniId);
        return Result.success(registrations);
    }
}
