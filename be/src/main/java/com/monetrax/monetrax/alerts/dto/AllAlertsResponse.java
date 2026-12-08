package com.monetrax.monetrax.alerts.dto;

import com.monetrax.monetrax.categories.dto.CategoryInformation;
import com.monetrax.monetrax.transactions.dto.PartialAccount;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AllAlertsResponse {
    private List<AlertInformationEnriched> alerts;
    private List<PartialAccount> accounts;
    private List<CategoryInformation> categoryInformationList;

}
