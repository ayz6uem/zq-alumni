package com.zq.alumni.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zq.alumni.common.exception.BusinessException;
import com.zq.alumni.dao.mapper.ActivityRegistrationMapper;
import com.zq.alumni.dao.mapper.AlumniActivityMapper;
import com.zq.alumni.entity.ActivityRegistration;
import com.zq.alumni.entity.AlumniActivity;
import com.zq.alumni.entity.dto.ActivityCreateDTO;
import com.zq.alumni.entity.enums.ActivityStatus;
import com.zq.alumni.entity.enums.RegistrationStatus;
import com.zq.alumni.service.ActivityService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ActivityServiceImpl implements ActivityService {

    private final AlumniActivityMapper activityMapper;
    private final ActivityRegistrationMapper registrationMapper;

    @Override
    @Transactional
    public AlumniActivity createActivity(ActivityCreateDTO dto, Long organizerId) {
        AlumniActivity activity = new AlumniActivity();
        BeanUtils.copyProperties(dto, activity);
        activity.setOrganizerId(organizerId);
        activity.setStatus(ActivityStatus.DRAFT);
        activity.setCurrentParticipants(0);
        activityMapper.insert(activity);

        log.info("活动创建成功: activityId={}, title={}", activity.getId(), dto.getTitle());
        return activity;
    }

    @Override
    public AlumniActivity getActivityById(Long id) {
        return activityMapper.selectById(id);
    }

    @Override
    public Page<AlumniActivity> getActivityPage(Integer page, Integer size, ActivityStatus status) {
        Page<AlumniActivity> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<AlumniActivity> wrapper = new LambdaQueryWrapper<AlumniActivity>()
                .orderByDesc(AlumniActivity::getCreatedAt);

        if (status != null) {
            wrapper.eq(AlumniActivity::getStatus, status);
        }

        return activityMapper.selectPage(pageParam, wrapper);
    }

    @Override
    @Transactional
    public void updateActivityStatus(Long id, ActivityStatus status) {
        AlumniActivity activity = activityMapper.selectById(id);
        if (activity == null) {
            throw new BusinessException("活动不存在");
        }

        activity.setStatus(status);
        activityMapper.updateById(activity);

        log.info("活动状态更新: activityId={}, status={}", id, status);
    }

    @Override
    @Transactional
    public void registerActivity(Long activityId, Long alumniId) {
        AlumniActivity activity = activityMapper.selectById(activityId);
        if (activity == null) {
            throw new BusinessException("活动不存在");
        }

        if (activity.getStatus() != ActivityStatus.PUBLISHED) {
            throw new BusinessException("活动不可报名");
        }

        ActivityRegistration existing = registrationMapper.selectByActivityIdAndAlumniId(activityId, alumniId);
        if (existing != null && existing.getStatus() != RegistrationStatus.CANCELLED) {
            throw new BusinessException("您已报名该活动");
        }

        int updated = activityMapper.incrementParticipants(activityId);
        if (updated == 0) {
            throw new BusinessException("活动报名人数已满");
        }

        if (existing != null) {
            existing.setStatus(RegistrationStatus.REGISTERED);
            registrationMapper.updateById(existing);
        } else {
            ActivityRegistration registration = new ActivityRegistration();
            registration.setActivityId(activityId);
            registration.setAlumniId(alumniId);
            registration.setStatus(RegistrationStatus.REGISTERED);
            registrationMapper.insert(registration);
        }

        log.info("活动报名成功: activityId={}, alumniId={}", activityId, alumniId);
    }

    @Override
    @Transactional
    public void cancelRegistration(Long activityId, Long alumniId) {
        ActivityRegistration registration = registrationMapper.selectByActivityIdAndAlumniId(activityId, alumniId);
        if (registration == null || registration.getStatus() == RegistrationStatus.CANCELLED) {
            throw new BusinessException("您未报名该活动");
        }

        if (registration.getStatus() == RegistrationStatus.CHECKED_IN) {
            throw new BusinessException("已签到的活动不可取消");
        }

        registration.setStatus(RegistrationStatus.CANCELLED);
        registrationMapper.updateById(registration);

        activityMapper.decrementParticipants(activityId);

        log.info("活动报名取消: activityId={}, alumniId={}", activityId, alumniId);
    }

    @Override
    @Transactional
    public void checkIn(Long activityId, Long alumniId) {
        ActivityRegistration registration = registrationMapper.selectByActivityIdAndAlumniId(activityId, alumniId);
        if (registration == null || registration.getStatus() == RegistrationStatus.CANCELLED) {
            throw new BusinessException("您未报名该活动");
        }

        if (registration.getStatus() == RegistrationStatus.CHECKED_IN) {
            throw new BusinessException("您已签到");
        }

        registration.setStatus(RegistrationStatus.CHECKED_IN);
        registrationMapper.updateById(registration);

        log.info("活动签到成功: activityId={}, alumniId={}", activityId, alumniId);
    }

    @Override
    public List<ActivityRegistration> getActivityRegistrations(Long activityId) {
        return registrationMapper.selectByActivityId(activityId);
    }

    @Override
    public List<ActivityRegistration> getMyRegistrations(Long alumniId) {
        return registrationMapper.selectByAlumniId(alumniId);
    }

    @Override
    public int getRegistrationCount(Long activityId) {
        List<ActivityRegistration> registrations = registrationMapper.selectByActivityId(activityId);
        return (int) registrations.stream()
                .filter(r -> r.getStatus() != RegistrationStatus.CANCELLED)
                .count();
    }
}
