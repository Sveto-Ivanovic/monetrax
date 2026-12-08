package com.monetrax.monetrax.transactions.dto;

import com.monetrax.monetrax.categories.dto.CategoryInformation;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TransactionPageResponse {
    private List<PartialAccount> accounts;
    private List<String> autoCompleteProducts;
    private List<TransactionInformationEnriched> transactions;
    private List<TransactionRecurrenceInformationEnriched> recurrenceTransactions;
    private List<CategoryInformation> categoryInformationList;
}
