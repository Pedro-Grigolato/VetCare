package br.com.vetcare.controller;

import br.com.vetcare.dto.PetRequestDTO;
import br.com.vetcare.dto.PetResponseDTO;
import br.com.vetcare.service.PetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pets")
@CrossOrigin
public class PetController {

    private final PetService petService;

    // Injeção via construtor
    public PetController(PetService petService) {
        this.petService = petService;
    }

    // Endpoint para cadastrar um novo pet (POST /pets)
    @PostMapping
    public ResponseEntity<PetResponseDTO> salvar(@RequestBody @Valid PetRequestDTO requestDTO) {
        PetResponseDTO petSalvo = petService.salvar(requestDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(petSalvo);
    }

    // Endpoint para listar todos os pets (GET /pets)
    @GetMapping
    public ResponseEntity<List<PetResponseDTO>> listarTodos() {
        List<PetResponseDTO> pets = petService.listarTodos();
        return ResponseEntity.ok(pets);
    }

    // Endpoint para buscar pet por ID (GET /pets/{id})
    @GetMapping("/{id}")
    public ResponseEntity<PetResponseDTO> buscarPorId(@PathVariable Long id) {
        PetResponseDTO pet = petService.buscarPorId(id);
        return ResponseEntity.ok(pet);
    }

    // Endpoint para atualizar pet (PUT /pets/{id})
    @PutMapping("/{id}")
    public ResponseEntity<PetResponseDTO> atualizar(@PathVariable Long id, @RequestBody @Valid PetRequestDTO requestDTO) {
        PetResponseDTO petAtualizado = petService.atualizar(id, requestDTO);
        return ResponseEntity.ok(petAtualizado);
    }

    // Endpoint para deletar pet (DELETE /pets/{id})
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        petService.deletar(id);
        return ResponseEntity.noContent().build();
    }
}