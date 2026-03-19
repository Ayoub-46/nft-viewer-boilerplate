// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/MockNFT.sol";

contract DeployMockNFT is Script {
    address constant ANVIL_ACCOUNT_0 = 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266;
    address constant ANVIL_ACCOUNT_1 = 0x70997970C51812dc3A010C7d01b50e0d17dc79C8;

    function run() external {
        // TODO (Exercice 1) : 
        // 1. Déclarez une variable string pour l'URI IPFS (générée à la question 1).
        // 2. Utilisez vm.startBroadcast(ANVIL_PRIVATE_KEY).
        // 3. Déployez une nouvelle instance de MockNFT.
        // 4. (Optionnel) Mintez quelques NFTs pour tester avec nft.batchMint(...).
        // 5. Utilisez vm.stopBroadcast().
        // 6. Sauvegardez l'adresse du contrat au format JSON dans "./deployments/local.json" en utilisant vm.writeFile().
    }
}