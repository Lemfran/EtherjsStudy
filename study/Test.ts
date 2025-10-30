import { ethers } from "ethers";

// 使用Alchemy的Arbitrum RPC端点
const ARBITRUM_RPC_URL = 'https://arb-mainnet.g.alchemy.com/v2/PXbekb6FJUvh7EmWwdefN';
const provider = new ethers.JsonRpcProvider(ARBITRUM_RPC_URL);

// ERC-20代币的基本ABI（至少包含balanceOf函数和decimals函数）
const ERC20_ABI = [
    "function balanceOf(address account) view returns (uint256)",
    "function decimals() view returns (uint8)",
    "function symbol() view returns (string)"
];

// Arbitrum网络上的USDC合约地址
const USDC_CONTRACT_ADDRESS = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831';

const main = async () => {
    const walletAddress = '0x18D9E01327844b66681890Af214636982b826715';
    
    try {
        // 查询ETH余额（在Arbitrum上是ETH）
        const ethBalance = await provider.getBalance(walletAddress);
        console.log(`ETH Balance of ${walletAddress}: ${ethers.formatEther(ethBalance)} ETH`);
        
        // 查询USDC余额
        const usdcContract = new ethers.Contract(USDC_CONTRACT_ADDRESS, ERC20_ABI, provider);
        const usdcBalance = await usdcContract.balanceOf(walletAddress);
        const usdcDecimals = await usdcContract.decimals();
        const usdcSymbol = await usdcContract.symbol();
        console.log(`USDC usdcBalance: ${usdcBalance}`);
        console.log(`USDC usdcDecimals: ${usdcDecimals}`);
        // 格式化USDC余额（考虑小数位数）
        // 将Number转换为BigInt后进行运算
        const divisor = BigInt(10) ** BigInt(usdcDecimals);
        const formattedUsdcBalance = Number(usdcBalance) / Number(divisor);
        console.log(`${usdcSymbol} Balance of ${walletAddress}: ${formattedUsdcBalance} ${usdcSymbol}`);
        
    } catch (error) {
        console.error('获取余额失败:', error);
    }
}

main();