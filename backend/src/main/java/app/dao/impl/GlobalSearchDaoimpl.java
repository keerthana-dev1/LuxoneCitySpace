
package app.dao.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import app.dao.GlobalSearchDao;
import app.dto.response.SearchItemResponse;
import app.mapper.GlobalSearchRowMapper;

@Repository
public class GlobalSearchDaoimpl implements GlobalSearchDao {

    // ==========================================
    // JDBC TEMPLATE
    // ==========================================

    @Autowired
    private JdbcTemplate jdbcTemplate;


    // ==========================================
    // ROW MAPPER
    // ==========================================

    @Autowired
    private GlobalSearchRowMapper globalSearchRowMapper;


    // ==========================================
    // SQL QUERIES
    // ==========================================

    @Value("${search.globalSearch}")
    private String globalSearchQuery;

    @Value("${search.globalSearchCount}")
    private String globalSearchCountQuery;


    // ==========================================
    // GLOBAL SEARCH
    // ==========================================

    @Override
    public List<SearchItemResponse> globalSearch(
            String searchPattern,
            int size,
            int offset) {

        return jdbcTemplate.query(
                globalSearchQuery,
                globalSearchRowMapper,
                searchPattern,
                searchPattern,
                size,
                offset
        );
    }


    // ==========================================
    // GLOBAL SEARCH COUNT
    // ==========================================

    @Override
    public Long countGlobalSearchResults(
            String searchPattern) {

        return jdbcTemplate.queryForObject(
                globalSearchCountQuery,
                Long.class,
                searchPattern,
                searchPattern
        );
    }

}
