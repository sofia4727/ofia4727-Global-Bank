package com.banco.graphql.controller;

import com.banco.graphql.entity.Client;
import com.banco.graphql.entity.Credit;
import com.banco.graphql.repository.ClientRepository;
import com.banco.graphql.repository.CreditRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import java.util.List;
import java.util.Optional;

@Controller
public class BankController {

    @Autowired
    private ClientRepository clientRepository;

    @Autowired
    private CreditRepository creditRepository;

    @QueryMapping
    public Credit creditStatus(@Argument Long id) {
        return creditRepository.findById(id).orElse(null);
    }

    @QueryMapping
    public List<Credit> creditsByCategory(@Argument Credit.Category category) {
        return creditRepository.findByCategory(category);
    }

    @QueryMapping
    public Iterable<Client> allClients() {
        return clientRepository.findAll();
    }

    @QueryMapping
    public Iterable<Credit> allCredits() {
        return creditRepository.findAll();
    }

    @QueryMapping
    public List<Credit> creditsByCedula(@Argument String cedula) {
        return creditRepository.findByClientCedula(cedula);
    }

    @MutationMapping
    public Client createClient(@Argument String cedula, @Argument String name, @Argument String email, @Argument String phone) {
        Client client = new Client();
        client.setCedula(cedula);
        client.setName(name);
        client.setEmail(email);
        client.setPhone(phone);
        return clientRepository.save(client);
    }

    @MutationMapping
    public Credit grantCredit(@Argument Long clientId, @Argument Double amount, @Argument Credit.Category category) {
        Optional<Client> clientOpt = clientRepository.findById(clientId);
        if (clientOpt.isEmpty()) {
            throw new RuntimeException("Client not found");
        }

        Credit credit = new Credit();
        credit.setAmount(amount);
        credit.setCategory(category);
        credit.setStatus(Credit.Status.PENDING); // Todos los créditos inician en pendiente
        credit.setClient(clientOpt.get());

        return creditRepository.save(credit);
    }

    @MutationMapping
    public Credit solicitarCredito(@Argument String cedula, @Argument Double amount, @Argument Credit.Category category) {
        Optional<Client> clientOpt = clientRepository.findByCedula(cedula);
        if (clientOpt.isEmpty()) {
            throw new RuntimeException("Client with cedula " + cedula + " not found");
        }

        Credit credit = new Credit();
        credit.setAmount(amount);
        credit.setCategory(category);
        credit.setStatus(Credit.Status.PENDING);
        credit.setClient(clientOpt.get());

        return creditRepository.save(credit);
    }

    @MutationMapping
    public Boolean deleteClient(@Argument String cedula) {
        Optional<Client> clientOpt = clientRepository.findByCedula(cedula);
        if (clientOpt.isEmpty()) {
            return false;
        }
        clientRepository.delete(clientOpt.get());
        return true;
    }
}
