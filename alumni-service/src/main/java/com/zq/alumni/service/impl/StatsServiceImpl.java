package com.zq.alumni.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.zq.alumni.dao.mapper.AlumniDonationMapper;
import com.zq.alumni.dao.mapper.AlumniProfileMapper;
import com.zq.alumni.entity.AlumniProfile;
import com.zq.alumni.entity.enums.AlumniStatus;
import com.zq.alumni.service.StatsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class StatsServiceImpl implements StatsService {

    private final AlumniProfileMapper alumniProfileMapper;
    private final AlumniDonationMapper donationMapper;

    private Cache<String, Object> statsCache;

    @PostConstruct
    public void init() {
        statsCache = Caffeine.newBuilder()
                .expireAfterWrite(5, TimeUnit.MINUTES)
                .maximumSize(100)
                .recordStats()
                .build();
    }

    @Override
    public Map<String, Object> getOverallStats() {
        return statsCache.get("overall_stats", k -> {
            Map<String, Object> stats = new HashMap<>();

            Long totalAlumni = alumniProfileMapper.selectCount(
                    new LambdaQueryWrapper<AlumniProfile>()
                            .eq(AlumniProfile::getStatus, AlumniStatus.VERIFIED)
            );
            stats.put("totalAlumni", totalAlumni);

            Long pendingReview = alumniProfileMapper.selectCount(
                    new LambdaQueryWrapper<AlumniProfile>()
                            .eq(AlumniProfile::getStatus, AlumniStatus.PENDING_REVIEW)
            );
            stats.put("pendingReview", pendingReview);

            Map<Integer, Long> yearDist = getGraduationYearDistribution();
            stats.put("graduationYearDistribution", yearDist);

            Map<String, Long> industryDist = getIndustryDistribution();
            stats.put("industryDistribution", industryDist);

            Map<String, Long> cityDist = getCityDistribution();
            stats.put("cityDistribution", cityDist);

            stats.put("totalDonations", donationMapper.sumTotalDonations());

            log.info("统计数据已缓存");
            return stats;
        });
    }

    @Override
    @SuppressWarnings("unchecked")
    public Map<Integer, Long> getGraduationYearDistribution() {
        return (Map<Integer, Long>) statsCache.get("year_distribution", k -> {
            List<AlumniProfile> allVerified = alumniProfileMapper.selectList(
                    new LambdaQueryWrapper<AlumniProfile>()
                            .eq(AlumniProfile::getStatus, AlumniStatus.VERIFIED)
                            .isNotNull(AlumniProfile::getGraduationYear)
            );

            return allVerified.stream()
                    .collect(Collectors.groupingBy(
                            AlumniProfile::getGraduationYear,
                            Collectors.counting()
                    ));
        });
    }

    @Override
    @SuppressWarnings("unchecked")
    public Map<String, Long> getIndustryDistribution() {
        return (Map<String, Long>) statsCache.get("industry_distribution", k -> {
            List<AlumniProfile> allVerified = alumniProfileMapper.selectList(
                    new LambdaQueryWrapper<AlumniProfile>()
                            .eq(AlumniProfile::getStatus, AlumniStatus.VERIFIED)
                            .isNotNull(AlumniProfile::getIndustry)
            );

            return allVerified.stream()
                    .filter(p -> p.getIndustry() != null)
                    .collect(Collectors.groupingBy(
                            p -> p.getIndustry().name(),
                            Collectors.counting()
                    ));
        });
    }

    @Override
    @SuppressWarnings("unchecked")
    public Map<String, Long> getCityDistribution() {
        return (Map<String, Long>) statsCache.get("city_distribution", k -> {
            List<AlumniProfile> allVerified = alumniProfileMapper.selectList(
                    new LambdaQueryWrapper<AlumniProfile>()
                            .eq(AlumniProfile::getStatus, AlumniStatus.VERIFIED)
                            .isNotNull(AlumniProfile::getCurrentCity)
            );

            return allVerified.stream()
                    .filter(p -> p.getCurrentCity() != null && !p.getCurrentCity().isEmpty())
                    .collect(Collectors.groupingBy(
                            AlumniProfile::getCurrentCity,
                            Collectors.counting()
                    ));
        });
    }

    @Override
    public void evictAllStats() {
        statsCache.invalidateAll();
        log.info("统计缓存已清除");
    }
}
