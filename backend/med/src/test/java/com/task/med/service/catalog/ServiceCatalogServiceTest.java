package com.task.med.service.catalog;

import com.task.med.entity.catalog.Category;
import com.task.med.repository.catalog.CategoryRepository;
import com.task.med.repository.catalog.ServiceRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ServiceCatalogServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ServiceRepository serviceRepository;

    @InjectMocks
    private ServiceCatalogService serviceCatalogService;

    @Test
    void deletesCategoryWithoutServices() {
        Category category = new Category("Терапия");
        when(categoryRepository.findById(3L)).thenReturn(Optional.of(category));
        when(serviceRepository.existsByCategoryId(3L)).thenReturn(false);

        serviceCatalogService.deleteCategory(3L);

        verify(categoryRepository).delete(category);
    }

    @Test
    void rejectsDeletingCategoryWithServices() {
        Category category = new Category("Терапия");
        when(categoryRepository.findById(3L)).thenReturn(Optional.of(category));
        when(serviceRepository.existsByCategoryId(3L)).thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> serviceCatalogService.deleteCategory(3L)
        );

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(categoryRepository, never()).delete(category);
    }

    @Test
    void reportsMissingCategoryWhenDeleting() {
        when(categoryRepository.findById(3L)).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> serviceCatalogService.deleteCategory(3L)
        );

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
    }
}
