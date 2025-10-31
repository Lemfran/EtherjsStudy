import { ethers } from "ethers";
import dotenv from 'dotenv';
dotenv.config();

// 交易配置常量
const DEFAULT_GAS_LIMIT = 1000000n;

// 利用Alchemy的rpc节点连接以太坊网络
const ALCHEMY_SEPOLIA_URL = 'https://eth-sepolia.g.alchemy.com/v2/PXbekb6FJUvh7EmWwdefN';
const provider = new ethers.JsonRpcProvider(ALCHEMY_SEPOLIA_URL);

// 利用私钥和provider创建wallet对象
const privateKey = process.env.PRIVATE_KEY_1!
//检查私钥是否存在
if (!privateKey) {
    throw new Error("PRIVATE_KEY_1 is not defined in environment variables");
}

const wallet1 = new ethers.Wallet(privateKey, provider)

// WETH的ABI
const abiWETH = [
    "event Approval(address indexed src, address indexed guy, uint wad)",
    "event Deposit(address indexed dst, uint wad)",
    "function allowance(address,address) view returns (uint256)",
    "function approve(address guy, uint256 wad) returns (bool)",
    "function balanceOf(address) view returns (uint256)",
    "function decimals() view returns (uint8)",
    "function deposit() payable",
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function totalSupply() view returns (uint256)",
    "function transfer(address dst, uint256 wad) returns (bool)",
    "function transferFrom(address src, address dst, uint256 wad) returns (bool)",
    "function withdraw(uint256 wad)",
    "receive() payable"
];


// const abiUniswapV3 = [
//     "function mint(address token0, address token1, uint24 fee, int24 tickLower, int24 tickUpper, uint256 amount0Desired, uint256 amount1Desired, uint256 amount0Min, uint256 amount1Min, address recipient, uint256 deadline) external returns (uint256 tokenId, uint128 liquidity, uint256 amount0, uint256 amount1)"
// ];

// 尝试使用不同的ABI格式，移除返回值定义以简化问题
const abiUniswapV3_1 = [
     "function mint((address token0, address token1, uint24 fee, int24 tickLower, int24 tickUpper, uint256 amount0Desired, uint256 amount1Desired, uint256 amount0Min, uint256 amount1Min, address recipient, uint256 deadline) params) external returns (uint256 tokenId, uint128 liquidity, uint256 amount0, uint256 amount1)"
];


const addressWETH = '0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9'
const addressMytoken = '0x7169D38820dfd117C3FA1f22a697dBA58d90BA06'
const luyouContract = '0x1238536071E1c677A632429e3655c799b22cDA52'
//const contractUniswapV3 = new ethers.Contract(luyouContract, abiUniswapV3, wallet1)
const contractUniswapV3_1 = new ethers.Contract(luyouContract, abiUniswapV3_1, wallet1)


const deadline = Math.floor(Date.now() / 1000) + 300; // 当前时间 + 5分钟（300秒）


const structMintParams = {
    token0: addressMytoken, // address类型
    token1: addressWETH, // address类型
    fee: 3000, // uint24类型
    tickLower: -200000, // int24类型
    tickUpper: -190000, // int24类型
    amount0Desired: 100000000000000n, // uint256类型
    amount1Desired: 100000000000000n, // uint256类型
    amount0Min: 1000000000000n, // uint256类型
    amount1Min: 1000000000000n, // uint256类型
    recipient: "0x552Cce5A11023057f42364Bcbb5EEcDe5eAD15e9", // address类型
    deadline: BigInt(deadline),// uint256类型
}

async function main() {
    try {
        // 获取钱包地址
        const walletAddress = await wallet1.getAddress();
        console.log(`当前钱包地址: ${walletAddress}`);
        
        // 1. 创建代币合约实例
        const token0Contract = new ethers.Contract(structMintParams.token0, abiWETH, wallet1);
        const token1Contract = new ethers.Contract(structMintParams.token1, abiWETH, wallet1);  
        
        // 2. 检查代币余额
        console.log("\n检查代币余额:");
        const token0Balance = await token0Contract.balanceOf(walletAddress);
        const token1Balance = await token1Contract.balanceOf(walletAddress);
        console.log(`Token0余额: ${ethers.formatEther(token0Balance)}`);
        console.log(`Token1余额: ${ethers.formatEther(token1Balance)}`);
        
        // 3. 授权Token0给合约
        console.log("\n为Token0添加授权给合约:");
        const token0ApproveTx = await token0Contract.approve(
            luyouContract, 
            structMintParams.amount0Desired
        );
        await token0ApproveTx.wait();
        console.log(`Token0授权成功，交易哈希: ${token0ApproveTx.hash}`);
        
        // 4. 授权Token1给合约
        console.log("\n为Token1添加授权给合约:");
        const token1ApproveTx = await token1Contract.approve(
            luyouContract, 
            structMintParams.amount1Desired
        );
        await token1ApproveTx.wait();
        console.log(`Token1授权成功，交易哈希: ${token1ApproveTx.hash}`);
        
        // 5. 验证授权状态
        console.log("\n验证授权状态:");
        const token0Allowance = await token0Contract.allowance(walletAddress, luyouContract);
        const token1Allowance = await token1Contract.allowance(walletAddress, luyouContract);
        console.log(`Token0授权金额: ${ethers.formatEther(token0Allowance)}`);
        console.log(`Token1授权金额: ${ethers.formatEther(token1Allowance)}`);
        
        // 6. 调用mint函数
        console.log("\n调用mint函数:");
        
        // 调试：检查生成的交易数据
        console.log("生成交易数据...");
        
        // 直接使用结构体参数，不需要额外包装
        console.log("使用的参数:", structMintParams);
        
        try {
                // 方法：尝试手动构建交易数据
                const tx = await contractUniswapV3_1.mint(
                    structMintParams,
                    {
                        gasLimit: DEFAULT_GAS_LIMIT,
                    }
                );
                
                // 等待交易确认
                console.log("交易发送成功，等待确认...");
                const receipt = await tx.wait();
                console.log("Mint交易成功，哈希:", tx.hash);
                console.log("确认数:", receipt.confirmations);
                
        } catch (txError) {
            console.error("交易失败:", txError);
            
            // 检查合约是否正确部署
            console.log("\n验证合约地址...");
            const code = await provider.getCode(luyouContract);
            console.log(`合约代码大小: ${code.length} 字节`);
            
            if (code === "0x") {
                console.error("错误: 合约地址无效或合约未部署");
            } else {
                console.log("合约地址有效，执行出错");
                
            }
        }
    } catch (error) {
        console.error("执行过程中出错:", error);
    }

}

main()