package com.banco.graphql.repository;

import com.banco.graphql.entity.Credit;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CreditRepository extends CrudRepository<Credit, Long> {
    List<Credit> findByCategory(Credit.Category category);
    List<Credit> findByClientCedula(String cedula);
}
