package com.zq.alumni.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.zq.alumni.entity.enums.NewsCategory;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("alumni_news")
public class AlumniNews {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String title;

    private String content;

    private NewsCategory category;

    private Long authorId;

    private LocalDateTime publishedAt;

    private Integer viewCount;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
