package com.zq.alumni.service;

import com.zq.alumni.entity.dto.AlumniQueryDTO;

import java.io.OutputStream;

public interface ExcelExportService {

    void exportAlumni(AlumniQueryDTO query, OutputStream outputStream, Long currentUserId);
}
