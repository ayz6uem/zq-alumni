package com.zq.alumni.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zq.alumni.common.exception.BusinessException;
import com.zq.alumni.dao.mapper.ActivityRegistrationMapper;
import com.zq.alumni.dao.mapper.AlumniActivityMapper;
import com.zq.alumni.entity.ActivityRegistration;
import com.zq.alumni.entity.AlumniActivity;
import com.zq.alumni.entity.dto.ActivityCreateDTO;
import com.zq.alumni.entity.enums.ActivityStatus;
import com.zq.alumni.entity.enums.ActivityType;
import com.zq.alumni.entity.enums.RegistrationStatus;
import com.zq.alumni.service.impl.ActivityServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("活动服务测试")
class ActivityServiceTest {

    @Mock
    private AlumniActivityMapper activityMapper;

    @Mock
    private ActivityRegistrationMapper registrationMapper;

    @InjectMocks
    private ActivityServiceImpl activityService;

    private ActivityCreateDTO createDTO;
    private AlumniActivity publishedActivity;

    @BeforeEach
    void setUp() {
        createDTO = new ActivityCreateDTO();
        createDTO.setTitle("2024届校友会");
        createDTO.setDescription("欢迎2024届校友参加");
        createDTO.setType(ActivityType.REUNION);
        createDTO.setLocation("北京国际会议中心");
        createDTO.setStartTime(LocalDateTime.of(2024, 10, 1, 10, 0));
        createDTO.setEndTime(LocalDateTime.of(2024, 10, 1, 16, 0));
        createDTO.setMaxParticipants(100);
        createDTO.setCoverImage("https://example.com/cover.jpg");

        publishedActivity = new AlumniActivity();
        publishedActivity.setId(1L);
        publishedActivity.setTitle("2024届校友会");
        publishedActivity.setStatus(ActivityStatus.PUBLISHED);
        publishedActivity.setMaxParticipants(100);
        publishedActivity.setCurrentParticipants(50);
    }

    @Test
    @DisplayName("测试创建活动成功")
    void testCreateActivity_Success() {
        when(activityMapper.insert(any(AlumniActivity.class))).thenAnswer(invocation -> {
            AlumniActivity activity = invocation.getArgument(0);
            activity.setId(1L);
            return 1;
        });

        AlumniActivity result = activityService.createActivity(createDTO, 1L);

        assertNotNull(result);
        assertEquals("2024届校友会", result.getTitle());
        assertEquals(ActivityStatus.DRAFT, result.getStatus());
        verify(activityMapper, times(1)).insert(any(AlumniActivity.class));
    }

    @Test
    @DisplayName("测试活动报名成功")
    void testRegisterActivity_Success() {
        when(activityMapper.selectById(1L)).thenReturn(publishedActivity);
        when(registrationMapper.selectByActivityIdAndAlumniId(1L, 100L)).thenReturn(null);
        when(activityMapper.incrementParticipants(1L)).thenReturn(1);
        when(registrationMapper.insert(any(ActivityRegistration.class))).thenReturn(1);

        activityService.registerActivity(1L, 100L);

        verify(activityMapper, times(1)).incrementParticipants(1L);
        verify(registrationMapper, times(1)).insert(any(ActivityRegistration.class));
    }

    @Test
    @DisplayName("测试活动不存在")
    void testRegisterActivity_ActivityNotFound() {
        when(activityMapper.selectById(999L)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            activityService.registerActivity(999L, 100L);
        });

        assertEquals("活动不存在", exception.getMessage());
    }

    @Test
    @DisplayName("测试活动不可报名（非发布状态）")
    void testRegisterActivity_NotPublished() {
        AlumniActivity draftActivity = new AlumniActivity();
        draftActivity.setId(1L);
        draftActivity.setStatus(ActivityStatus.DRAFT);

        when(activityMapper.selectById(1L)).thenReturn(draftActivity);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            activityService.registerActivity(1L, 100L);
        });

        assertEquals("活动不可报名", exception.getMessage());
    }

    @Test
    @DisplayName("测试已报名不可重复报名")
    void testRegisterActivity_AlreadyRegistered() {
        ActivityRegistration registration = new ActivityRegistration();
        registration.setStatus(RegistrationStatus.REGISTERED);

        when(activityMapper.selectById(1L)).thenReturn(publishedActivity);
        when(registrationMapper.selectByActivityIdAndAlumniId(1L, 100L)).thenReturn(registration);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            activityService.registerActivity(1L, 100L);
        });

        assertEquals("您已报名该活动", exception.getMessage());
    }

    @Test
    @DisplayName("测试活动报名人数已满")
    void testRegisterActivity_FullCapacity() {
        when(activityMapper.selectById(1L)).thenReturn(publishedActivity);
        when(registrationMapper.selectByActivityIdAndAlumniId(1L, 100L)).thenReturn(null);
        when(activityMapper.incrementParticipants(1L)).thenReturn(0);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            activityService.registerActivity(1L, 100L);
        });

        assertEquals("活动报名人数已满", exception.getMessage());
    }

    @Test
    @DisplayName("测试取消报名成功")
    void testCancelRegistration_Success() {
        ActivityRegistration registration = new ActivityRegistration();
        registration.setActivityId(1L);
        registration.setAlumniId(100L);
        registration.setStatus(RegistrationStatus.REGISTERED);

        when(registrationMapper.selectByActivityIdAndAlumniId(1L, 100L)).thenReturn(registration);
        when(registrationMapper.updateById(any(ActivityRegistration.class))).thenReturn(1);
        when(activityMapper.decrementParticipants(1L)).thenReturn(1);

        activityService.cancelRegistration(1L, 100L);

        verify(registrationMapper, times(1)).updateById(any(ActivityRegistration.class));
        verify(activityMapper, times(1)).decrementParticipants(1L);
        assertEquals(RegistrationStatus.CANCELLED, registration.getStatus());
    }

    @Test
    @DisplayName("测试已签到不可取消报名")
    void testCancelRegistration_CheckedIn() {
        ActivityRegistration registration = new ActivityRegistration();
        registration.setStatus(RegistrationStatus.CHECKED_IN);

        when(registrationMapper.selectByActivityIdAndAlumniId(1L, 100L)).thenReturn(registration);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            activityService.cancelRegistration(1L, 100L);
        });

        assertEquals("已签到的活动不可取消", exception.getMessage());
    }

    @Test
    @DisplayName("测试活动签到成功")
    void testCheckIn_Success() {
        ActivityRegistration registration = new ActivityRegistration();
        registration.setStatus(RegistrationStatus.REGISTERED);

        when(registrationMapper.selectByActivityIdAndAlumniId(1L, 100L)).thenReturn(registration);
        when(registrationMapper.updateById(any(ActivityRegistration.class))).thenReturn(1);

        activityService.checkIn(1L, 100L);

        verify(registrationMapper, times(1)).updateById(any(ActivityRegistration.class));
        assertEquals(RegistrationStatus.CHECKED_IN, registration.getStatus());
    }

    @Test
    @DisplayName("测试获取活动列表")
    void testGetActivityPage() {
        Page<AlumniActivity> pageResult = new Page<>(1, 10);
        pageResult.setRecords(Collections.singletonList(publishedActivity));
        pageResult.setTotal(1);

        when(activityMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class))).thenReturn(pageResult);

        Page<AlumniActivity> result = activityService.getActivityPage(1, 10, ActivityStatus.PUBLISHED);

        assertNotNull(result);
        assertEquals(1, result.getTotal());
        assertEquals(1, result.getRecords().size());
    }
}
