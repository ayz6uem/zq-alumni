package com.zq.alumni.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zq.alumni.common.exception.BusinessException;
import com.zq.alumni.common.result.PageResult;
import com.zq.alumni.dao.mapper.*;
import com.zq.alumni.entity.*;
import com.zq.alumni.entity.dto.*;
import com.zq.alumni.entity.enums.AlumniStatus;
import com.zq.alumni.service.AlumniService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AlumniServiceImpl implements AlumniService {

    private final AlumniProfileMapper alumniProfileMapper;
    private final EducationHistoryMapper educationHistoryMapper;
    private final CareerHistoryMapper careerHistoryMapper;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public Long register(AlumniRegisterDTO dto) {
        if (checkDuplicateRegistration(dto.getStudentId(), dto.getGraduationYear())) {
            throw new BusinessException("该学号和毕业年份已存在校友记录");
        }

        if (userMapper.selectByUsername(dto.getUsername()) != null) {
            throw new BusinessException("用户名已存在");
        }

        User user = new User();
        user.setUsername(dto.getUsername());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setEmail(dto.getEmail());
        user.setRole("ALUMNI");
        user.setEnabled(true);
        userMapper.insert(user);

        AlumniProfile profile = new AlumniProfile();
        BeanUtils.copyProperties(dto, profile);
        profile.setUserId(user.getId());
        profile.setStatus(AlumniStatus.PENDING_REVIEW);
        alumniProfileMapper.insert(profile);

        if (dto.getEducationHistories() != null && !dto.getEducationHistories().isEmpty()) {
            for (EducationHistoryDTO eduDto : dto.getEducationHistories()) {
                EducationHistory edu = new EducationHistory();
                BeanUtils.copyProperties(eduDto, edu);
                edu.setAlumniId(profile.getId());
                educationHistoryMapper.insert(edu);
            }
        }

        if (dto.getCareerHistories() != null && !dto.getCareerHistories().isEmpty()) {
            for (CareerHistoryDTO careerDto : dto.getCareerHistories()) {
                CareerHistory career = new CareerHistory();
                BeanUtils.copyProperties(careerDto, career);
                career.setAlumniId(profile.getId());
                careerHistoryMapper.insert(career);
            }
        }

        log.info("校友注册成功: userId={}, name={}", user.getId(), dto.getName());
        return profile.getId();
    }

    @Override
    @Transactional
    public void updateProfile(Long userId, AlumniUpdateDTO dto) {
        AlumniProfile profile = alumniProfileMapper.selectOne(
                new LambdaQueryWrapper<AlumniProfile>()
                        .eq(AlumniProfile::getUserId, userId)
        );

        if (profile == null) {
            throw new BusinessException("校友信息不存在");
        }

        AlumniStatus originalStatus = profile.getStatus();

        BeanUtils.copyProperties(dto, profile);
        
        if (originalStatus == AlumniStatus.VERIFIED) {
            profile.setStatus(AlumniStatus.PENDING_REVIEW);
        }

        alumniProfileMapper.updateById(profile);

        if (dto.getEducationHistories() != null) {
            educationHistoryMapper.deleteByAlumniId(profile.getId());
            for (EducationHistoryDTO eduDto : dto.getEducationHistories()) {
                EducationHistory edu = new EducationHistory();
                BeanUtils.copyProperties(eduDto, edu);
                edu.setId(null);
                edu.setAlumniId(profile.getId());
                educationHistoryMapper.insert(edu);
            }
        }

        if (dto.getCareerHistories() != null) {
            careerHistoryMapper.deleteByAlumniId(profile.getId());
            for (CareerHistoryDTO careerDto : dto.getCareerHistories()) {
                CareerHistory career = new CareerHistory();
                BeanUtils.copyProperties(careerDto, career);
                career.setId(null);
                career.setAlumniId(profile.getId());
                careerHistoryMapper.insert(career);
            }
        }

        log.info("校友信息更新成功: alumniId={}", profile.getId());
    }

    @Override
    public AlumniDetailVO getMyProfile(Long userId) {
        AlumniProfile profile = alumniProfileMapper.selectOne(
                new LambdaQueryWrapper<AlumniProfile>()
                        .eq(AlumniProfile::getUserId, userId)
        );

        if (profile == null) {
            return null;
        }

        return buildAlumniDetailVO(profile, true);
    }

    @Override
    public AlumniDetailVO getAlumniDetail(Long id, Long currentUserId) {
        AlumniProfile profile = alumniProfileMapper.selectById(id);
        if (profile == null) {
            throw new BusinessException("校友不存在");
        }

        AlumniProfile currentProfile = null;
        if (currentUserId != null) {
            currentProfile = alumniProfileMapper.selectOne(
                    new LambdaQueryWrapper<AlumniProfile>()
                            .eq(AlumniProfile::getUserId, currentUserId)
            );
        }

        boolean isOwnerOrVerified = (currentProfile != null && currentProfile.getId().equals(id))
                || (currentProfile != null && currentProfile.getStatus() == AlumniStatus.VERIFIED);

        return buildAlumniDetailVO(profile, isOwnerOrVerified);
    }

    @Override
    public PageResult<AlumniSimpleVO> searchAlumni(AlumniQueryDTO query, Long currentUserId) {
        Page<AlumniSimpleVO> page = new Page<>(query.getPage(), query.getSize());
        Page<AlumniSimpleVO> resultPage = alumniProfileMapper.selectAlumniPage(page, query);

        return new PageResult<>(
                resultPage.getRecords(),
                resultPage.getTotal(),
                resultPage.getSize(),
                resultPage.getCurrent()
        );
    }

    @Override
    @Transactional
    public void reviewAlumni(Long id, AlumniStatus status, String comment) {
        AlumniProfile profile = alumniProfileMapper.selectById(id);
        if (profile == null) {
            throw new BusinessException("校友不存在");
        }

        profile.setStatus(status);
        alumniProfileMapper.updateById(profile);

        log.info("校友审核完成: alumniId={}, status={}", id, status);
    }

    @Override
    public boolean checkDuplicateRegistration(String studentId, Integer graduationYear) {
        List<AlumniProfile> existing = alumniProfileMapper.selectByStudentIdAndGraduationYear(studentId, graduationYear);
        return !existing.isEmpty();
    }

    @Override
    public PageResult<AlumniSimpleVO> getSameGraduationYear(Long graduationYear, Integer page, Integer size) {
        Page<AlumniProfile> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<AlumniProfile> wrapper = new LambdaQueryWrapper<AlumniProfile>()
                .eq(AlumniProfile::getGraduationYear, graduationYear)
                .eq(AlumniProfile::getStatus, AlumniStatus.VERIFIED)
                .orderByDesc(AlumniProfile::getCreatedAt);

        Page<AlumniProfile> resultPage = alumniProfileMapper.selectPage(pageParam, wrapper);

        List<AlumniSimpleVO> voList = resultPage.getRecords().stream()
                .map(this::convertToSimpleVO)
                .collect(Collectors.toList());

        return new PageResult<>(voList, resultPage.getTotal(), resultPage.getSize(), resultPage.getCurrent());
    }

    @Override
    public PageResult<AlumniSimpleVO> getSameCollegeMajor(String college, String major, Integer page, Integer size) {
        Page<AlumniProfile> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<AlumniProfile> wrapper = new LambdaQueryWrapper<AlumniProfile>()
                .eq(AlumniProfile::getCollege, college)
                .eq(AlumniProfile::getMajor, major)
                .eq(AlumniProfile::getStatus, AlumniStatus.VERIFIED)
                .orderByDesc(AlumniProfile::getCreatedAt);

        Page<AlumniProfile> resultPage = alumniProfileMapper.selectPage(pageParam, wrapper);

        List<AlumniSimpleVO> voList = resultPage.getRecords().stream()
                .map(this::convertToSimpleVO)
                .collect(Collectors.toList());

        return new PageResult<>(voList, resultPage.getTotal(), resultPage.getSize(), resultPage.getCurrent());
    }

    private AlumniDetailVO buildAlumniDetailVO(AlumniProfile profile, boolean showSensitiveInfo) {
        AlumniDetailVO vo = new AlumniDetailVO();
        BeanUtils.copyProperties(profile, vo);

        if (!showSensitiveInfo) {
            vo.setEmail(null);
            vo.setPhone(null);
            vo.setWechat(null);
            vo.setLinkedin(null);
        }

        List<EducationHistory> educationHistories = educationHistoryMapper.selectByAlumniId(profile.getId());
        List<EducationHistoryDTO> eduDTOs = new ArrayList<>();
        for (EducationHistory edu : educationHistories) {
            EducationHistoryDTO dto = new EducationHistoryDTO();
            BeanUtils.copyProperties(edu, dto);
            eduDTOs.add(dto);
        }
        vo.setEducationHistories(eduDTOs);

        List<CareerHistory> careerHistories = careerHistoryMapper.selectByAlumniId(profile.getId());
        List<CareerHistoryDTO> careerDTOs = new ArrayList<>();
        for (CareerHistory career : careerHistories) {
            CareerHistoryDTO dto = new CareerHistoryDTO();
            BeanUtils.copyProperties(career, dto);
            careerDTOs.add(dto);
        }
        vo.setCareerHistories(careerDTOs);

        return vo;
    }

    private AlumniSimpleVO convertToSimpleVO(AlumniProfile profile) {
        AlumniSimpleVO vo = new AlumniSimpleVO();
        BeanUtils.copyProperties(profile, vo);
        return vo;
    }
}
