package com.zq.alumni.service;

import com.zq.alumni.entity.AlumniActivity;
import com.zq.alumni.entity.ActivityRegistration;
import com.zq.alumni.entity.dto.ActivityCreateDTO;
import com.zq.alumni.entity.enums.ActivityStatus;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;

import java.util.List;

public interface ActivityService {

    AlumniActivity createActivity(ActivityCreateDTO dto, Long organizerId);

    AlumniActivity getActivityById(Long id);

    Page<AlumniActivity> getActivityPage(Integer page, Integer size, ActivityStatus status);

    void updateActivityStatus(Long id, ActivityStatus status);

    void registerActivity(Long activityId, Long alumniId);

    void cancelRegistration(Long activityId, Long alumniId);

    void checkIn(Long activityId, Long alumniId);

    List<ActivityRegistration> getActivityRegistrations(Long activityId);

    List<ActivityRegistration> getMyRegistrations(Long alumniId);

    int getRegistrationCount(Long activityId);
}
