package com.pradakshanalu.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pradakshanalu.dao.UserRepository;
import com.pradakshanalu.model.User;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SecurityUserDetailsService implements UserDetailsService {
    
    private final UserRepository userRepository;
    
    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
        
        List<org.springframework.security.core.GrantedAuthority> authorities = new ArrayList<>();
        if (user.getAuthorities() != null) {
            for (com.pradakshanalu.model.Authority authority : user.getAuthorities()) {
                
                String role = authority.getRole().startsWith("ROLE_") ? authority.getRole() : "ROLE_" + authority.getRole();
                authorities.add(new org.springframework.security.core.authority.SimpleGrantedAuthority(role));
            }
        }
        
        // Fallback just in case the user has no authorities assigned in the database yet
        if (authorities.isEmpty()) {
            authorities.add(new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_USER"));
        }
        
        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),
                user.isEnabled(),
                true,
                true,
                true,
                authorities
        );
    }
}