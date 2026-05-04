package com.zq.alumni.controller;

import com.zq.alumni.common.result.Result;
import com.zq.alumni.service.StatsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "统计管理", description = "数据统计相关接口")
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class StatsController {

    private final StatsService statsService;

    @Operation(summary = "获取总体统计数据")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/stats")
    public Result<Map<String, Object>> getOverallStats() {
        Map<String, Object> stats = statsService.getOverallStats();
        return Result.success(stats);
    }

    @Operation(summary = "获取毕业年份分布")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/stats/graduation-year")
    public Result<Map<Integer, Long>> getGraduationYearDistribution() {
        Map<Integer, Long> distribution = statsService.getGraduationYearDistribution();
        return Result.success(distribution);
    }

    @Operation(summary = "获取行业分布")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/stats/industry")
    public Result<Map<String, Long>> getIndustryDistribution() {
        Map<String, Long> distribution = statsService.getIndustryDistribution();
        return Result.success(distribution);
    }

    @Operation(summary = "获取城市分布")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/stats/city")
    public Result<Map<String, Long>> getCityDistribution() {
        Map<String, Long> distribution = statsService.getCityDistribution();
        return Result.success(distribution);
    }

    @Operation(summary = "清除统计缓存")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/stats/evict-cache")
    public Result<Void> evictCache() {
        statsService.evictAllStats();
        return Result.success();
    }
}
