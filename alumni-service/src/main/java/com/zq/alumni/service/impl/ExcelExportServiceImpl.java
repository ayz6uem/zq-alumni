package com.zq.alumni.service.impl;

import com.alibaba.excel.EasyExcel;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zq.alumni.dao.mapper.AlumniProfileMapper;
import com.zq.alumni.entity.AlumniProfile;
import com.zq.alumni.entity.dto.AlumniQueryDTO;
import com.zq.alumni.entity.enums.AlumniStatus;
import com.zq.alumni.entity.excel.AlumniExcelData;
import com.zq.alumni.service.ExcelExportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExcelExportServiceImpl implements ExcelExportService {

    private final AlumniProfileMapper alumniProfileMapper;

    @Override
    public void exportAlumni(AlumniQueryDTO query, OutputStream outputStream, Long currentUserId) {
        List<AlumniProfile> alumniList = alumniProfileMapper.selectAllForExport(query);

        AlumniProfile currentProfile = null;
        if (currentUserId != null) {
            currentProfile = alumniProfileMapper.selectOne(
                    new LambdaQueryWrapper<AlumniProfile>()
                            .eq(AlumniProfile::getUserId, currentUserId)
            );
        }

        boolean isVerified = currentProfile != null && currentProfile.getStatus() == AlumniStatus.VERIFIED;

        List<AlumniExcelData> excelDataList = new ArrayList<>();
        for (AlumniProfile alumni : alumniList) {
            AlumniExcelData data = convertToExcelData(alumni, isVerified);
            excelDataList.add(data);
        }

        EasyExcel.write(outputStream, AlumniExcelData.class)
                .sheet("校友通讯录")
                .doWrite(excelDataList);

        log.info("导出校友通讯录: 共{}条记录", excelDataList.size());
    }

    private AlumniExcelData convertToExcelData(AlumniProfile profile, boolean showSensitiveInfo) {
        AlumniExcelData data = new AlumniExcelData();
        BeanUtils.copyProperties(profile, data);

        if (profile.getDegree() != null) {
            data.setDegree(profile.getDegree().name());
        }
        if (profile.getIndustry() != null) {
            data.setIndustry(profile.getIndustry().name());
        }
        if (profile.getStatus() != null) {
            data.setStatus(profile.getStatus().name());
        }

        if (!showSensitiveInfo) {
            data.setEmail(null);
            data.setPhone(null);
            data.setWechat(null);
            data.setLinkedin(null);
        }

        return data;
    }
}
