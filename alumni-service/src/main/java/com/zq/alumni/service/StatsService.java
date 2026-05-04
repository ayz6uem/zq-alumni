package com.zq.alumni.service;

import java.util.Map;

public interface StatsService {

    Map<String, Object> getOverallStats();

    Map<Integer, Long> getGraduationYearDistribution();

    Map<String, Long> getIndustryDistribution();

    Map<String, Long> getCityDistribution();

    void evictAllStats();
}
