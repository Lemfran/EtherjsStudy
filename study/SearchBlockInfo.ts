import { ethers } from "ethers";

const ALCHEMY_MAINNET_URL = 'https://eth-mainnet.g.alchemy.com/v2/PXbekb6FJUvh7EmWwdefN';

const provider = new ethers.JsonRpcProvider(ALCHEMY_MAINNET_URL)

const main = async () => {
    const balance = await provider.getBalance(`vitalik.eth`);
    console.log(`ETH Balance of vitalik: ${ethers.formatEther(balance)} ETH`);
    console.log("\n3. 查询区块高度")
    const blockNumber = await provider.getBlockNumber();
    console.log(blockNumber);
    console.log("\n4. 查询 vitalik 钱包历史交易次数")
    const txCount = await provider.getTransactionCount("vitalik.eth");
    console.log(txCount);
    // 5. 查询当前建议的gas设置
    console.log("\n5. 查询当前建议的gas设置")
    const feeData = await provider.getFeeData();
    console.log(feeData);
    console.log("\n6. 查询区块信息")
    const block = await provider.getBlock(0);
    console.log(block);
    console.log("\n7. 给定合约地址查询合约bytecode，例子用的WETH地址")
    const code = await provider.getCode("0xc778417e063141139fce010982780140aa0cd5ab");
    console.log(code);

}   
main()
