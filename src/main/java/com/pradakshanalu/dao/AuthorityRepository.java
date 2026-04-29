package com.pradakshanalu.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.pradakshanalu.model.Authority;

@Repository
public interface AuthorityRepository extends JpaRepository<Authority, Long> {
}