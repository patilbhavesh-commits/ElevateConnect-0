package com.elevateconnect.repository;

import com.elevateconnect.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    Boolean existsByEmail(String email);

    List<User> findByRole(com.elevateconnect.model.Role role);

    List<User> findByRoleAndAccountStatus(com.elevateconnect.model.Role role, com.elevateconnect.model.AccountStatus accountStatus);
}
