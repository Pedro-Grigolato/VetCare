package br.com.vetcare.service;

import br.com.vetcare.dto.PetRequestDTO;
import br.com.vetcare.dto.PetResponseDTO;
import br.com.vetcare.entity.Pet;
import br.com.vetcare.exception.ResourceNotFoundException;
import br.com.vetcare.repository.PetRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PetService {

    private final PetRepository petRepository;

    // Injeção via construtor
    public PetService(PetRepository petRepository) {
        this.petRepository = petRepository;
    }

    // Cadastrar um novo pet
    public PetResponseDTO salvar(PetRequestDTO requestDTO) {
        Pet pet = new Pet();
        pet.setNome(requestDTO.getNome());
        pet.setIdade(requestDTO.getIdade());
        pet.setEspecie(requestDTO.getEspecie());
        pet.setRaca(requestDTO.getRaca());
        pet.setPorte(requestDTO.getPorte());
        pet.setStatus(requestDTO.getStatus());
        pet.setFoto(requestDTO.getFoto());

        Pet petSalvo = petRepository.save(pet);
        return new PetResponseDTO(petSalvo);
    }

    // Listar todos os pets
    public List<PetResponseDTO> listarTodos() {
        List<Pet> pets = petRepository.findAll();
        return pets.stream()
                .map(PetResponseDTO::new)
                .collect(Collectors.toList());
    }

    // Buscar pet por ID
    public PetResponseDTO buscarPorId(Long id) {
        Pet pet = petRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pet não encontrado com o ID: " + id));
        return new PetResponseDTO(pet);
    }

    // Atualizar pet existente
    public PetResponseDTO atualizar(Long id, PetRequestDTO requestDTO) {
        Pet petExistente = petRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pet não encontrado com o ID: " + id));

        petExistente.setNome(requestDTO.getNome());
        petExistente.setEspecie(requestDTO.getEspecie());
        petExistente.setRaca(requestDTO.getRaca());
        petExistente.setPorte(requestDTO.getPorte());
        petExistente.setStatus(requestDTO.getStatus());

        Pet petAtualizado = petRepository.save(petExistente);
        return new PetResponseDTO(petAtualizado);
    }

    // Deletar pet
    public void deletar(Long id) {
        if (!petRepository.existsById(id)) {
            throw new ResourceNotFoundException("Pet não encontrado com o ID: " + id);
        }
        petRepository.deleteById(id);
    }
}